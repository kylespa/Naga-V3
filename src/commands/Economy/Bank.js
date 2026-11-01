const { Command } = require('@sapphire/framework');

class Bank extends Command {
    constructor(context, options) {
        super(context, {
            ...options, 
            name: 'bank',
            aliases: ['createbank'],
            description: 'Create a bank account.',
            detailedDescription: {
                'Command Forms and Arguments': 'n.bank'
            }
        });
    }

    registerApplicationCommands(registry) {
        registry.registerChatInputCommand((builder) =>
        builder
        .setName('bank')
        .setDescription('Create a bank account.')
        )
    };

    async bank(messageOrInteraction) {
        try {
            const member = messageOrInteraction.member;
            const profile = await this.container.models.get('profile').findById(member.id);

            if (!profile || profile.data.economy.wallet === null) {
                return this.container.utils.sendError(messageOrInteraction.channel, `You need credits to create a bank account! To create a wallet, run **\`${this.container.prefix}register\`**.`)
            };
            
            if (profile.data.economy.bank !== null ) {
                return this.container.utils.sendError(messageOrInteraction.channel, 'You already have a bank account.');
            };

            if (profile.data.economy.wallet < 2500) {
                return this.container.utils.sendError(messageOrInteraction.channel, `You do not have enough credits to create a bank account - you need ${2500 - (profile.data.economy.wallet)} more.`)
            };

            profile.data.economy.wallet = profile.data.economy.wallet - 2500;
            profile.data.economy.bank = 2500;

            return profile.save().then(() => this.container.utils.sendSuccess(messageOrInteraction.channel, 'Successfully created bank account.'));
        } catch (err) {
            return this.container.utils.sendError(messageOrInteraction.channel, `An error occurred: \`\`\`${err}\`\`\``);
        }
    }

    async messageRun(message) {
        this.bank(message);
    };

    async chatInputRun(interaction) {
        await interaction.deferReply();
        this.bank(interaction);
    };
};

module.exports = { Bank };